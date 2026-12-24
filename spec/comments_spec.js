
import {XMLParser, XMLBuilder, XMLValidator} from "../src/fxp.js";

describe("Comments", function() {

  it("should parse comment and build them back", function() {
    const XMLdata = `
    <!--Students grades are uploaded by months-->
    <class_list>
       <student>
         <!--Student details-->
         <!--A second comment-->
         <!-- A third comment -->
         <name>Tanmay</name>
         <!-->> ISO DICTIONARY TYPES <<-->
         <grade>A</grade>
       </student>
    </class_list>`;

      const options = {
        ignoreAttributes: false,
        format: true,
        commentPropName: "#comment",
        preserveOrder: true
      };
      const parser = new XMLParser(options);
      let result = parser.parse(XMLdata);
      // console.log(JSON.stringify(result, null,4));

      const builder = new XMLBuilder(options);
      const output = builder.build(result);
    //   console.log(output);
      expect(output.replace(/\s+/g, "")).toEqual(XMLdata.replace(/\s+/g, ""));
});
  
it("should build XML with Comments without parseOrder", function() {
  const input = {
      "any_name": {
          "person": {
              "phone": [
                  122233344550,
                  122233344551,
                  ""
              ],
              "name":  [
                  `<some>Jack</some>Jack`,
                  `<some>Mohan</some>`
              ],
              "blank": "",
              "another": {
                "phone":  "1245789",
              }
          }
      }
  };
  const expected = `
  <any_name>
    <person>
      <!--122233344550-->
      <!--122233344551-->
      <!---->
      <name><some>Jack</some>Jack</name>
      <name><some>Mohan</some></name>
      <blank></blank>
      <another>
        <!--1245789-->
      </another>
    </person>
  </any_name>`;
  
  const options = {
      processEntities:false,
      format: true,
      ignoreAttributes: false,
      commentPropName: "phone"
  };

  const builder = new XMLBuilder(options);
  const xmlOutput = builder.build(input);
  // console.log(xmlOutput);
  expect(xmlOutput.replace(/\s+/g, "")).toEqual(expected.replace(/\s+/g, ""));
});

it("should neutralize comment delimiters when building so a value cannot break out (GHSA-gh4j-gqv2-49f6)", function() {
  const payload = "a--><script>alert(1)</script><!--b";
  const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "");

  const out1 = new XMLBuilder({ commentPropName: "#comment", format: false })
    .build({ note: { "#comment": payload } });
  expect(XMLValidator.validate("<r>" + out1 + "</r>")).toBe(true);
  expect(stripComments(out1)).not.toContain("<script>");

  const out2 = new XMLBuilder({ preserveOrder: true, commentPropName: "#comment", format: false })
    .build([{ "#comment": [{ "#text": payload }] }]);
  expect(XMLValidator.validate("<r>" + out2 + "</r>")).toBe(true);
  expect(stripComments(out2)).not.toContain("<script>");
});

it("should neutralize triple-dash and nested-object comment delimiters when building (GHSA-gh4j-gqv2-49f6)", function() {
  const stripComments = (s) => s.replace(/<!--[\s\S]*?-->/g, "");

  // "--->" must not survive as "-->" after a single "--" replacement
  const out1 = new XMLBuilder({ preserveOrder: true, commentPropName: "#comment", format: false })
    .build([{ "#comment": [{ "#text": "a---><script>alert(1)</script><!---b" }] }]);
  expect(out1).toEqual("<!--a- - -><script>alert(1)</script><!- - -b-->");
  expect(XMLValidator.validate("<r>" + out1 + "</r>")).toBe(true);
  expect(stripComments(out1)).not.toContain("<script>");

  // comment built from a nested object (buildObjectNode path)
  const out2 = new XMLBuilder({ commentPropName: "#comment", processEntities: false, format: false })
    .build({ root: { "#comment": { b: "1", "#text": "--><script>alert(1)</script><!--" } } });
  expect(out2).toEqual("<root><!--<b>1</b>- -><script>alert(1)</script><!- - --></root>");
  expect(XMLValidator.validate(out2)).toBe(true);
  expect(stripComments(out2)).not.toContain("<script>");
});

});

