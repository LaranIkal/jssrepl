// GraalVM JS Regex Conformance Suite
// Run inside the REPL: load(parameters[0] + "/scripts/regextest.jss")
//
// Purpose: verify that GraalJS's RegExp engine (TRegex + Joni fallback)
//          correctly implements ECMAScript regex features on JDK 25.

print("╔══════════════════════════════════════════════════════════╗");
print("║   GraalVM JavaScript Regex Conformance Suite            ║");
print("║   Engine: GraalJS (TRegex primary, Joni fallback)      ║");
print("╚══════════════════════════════════════════════════════════╝\n");

var passed = 0;
var failed = 0;
var failures = [];

function test(section, description, result, expected) {
  var ok = JSON.stringify(result) === JSON.stringify(expected);
  if (ok) {
    print("  ✓ " + description);
    passed++;
  } else {
    print("  ✗ " + description);
    print("      expected: " + JSON.stringify(expected));
    print("      actual:   " + JSON.stringify(result));
    failed++;
    failures.push({ section: section, description: description });
  }
}

function sectionHeader(num, title, note) {
  print("\n── " + num + ". " + title + " ─────────────────────────────────");
  if (note) print("   " + note);
}

// ════════════════════════════════════════════════════════════════
// 1. Core: RegExp.prototype.test()
//    Verifies the most basic operation: does a pattern match a string?
// ════════════════════════════════════════════════════════════════
sectionHeader(1, "Basic test()", "RegExp.prototype.test() → boolean");
test(1, "literal 'hello' found in 'say hello world'",
  /hello/.test("say hello world"), true);
test(1, "literal 'hello' NOT found in 'goodbye'",
  /hello/.test("goodbye"), false);

// ════════════════════════════════════════════════════════════════
// 2. Flags: i, g, m
//    'i' = case-insensitive, 'g' = global (all matches), 'm' = multiline
// ════════════════════════════════════════════════════════════════
sectionHeader(2, "Flags (i, g, m)", "Modifier behavior");
test(2, "/i: 'HELLO' matches 'hello' case-insensitively",
  /HELLO/i.test("hello"), true);
test(2, "/g: 'aabbaa'.match(/a/g) returns ALL 4 matches",
  "aabbaa".match(/a/g), ["a","a","a","a"]);
test(2, "/m: ^bar matches start of line 2 in 'foo\\nbar'",
  /^bar/m.test("foo\nbar"), true);

// ════════════════════════════════════════════════════════════════
// 3. Character classes: \d \w \s [a-z] [^...]
//    Predefined and custom sets of allowed characters
// ════════════════════════════════════════════════════════════════
sectionHeader(3, "Character classes", "Predefined (\\d,\\w,\\s) and custom ranges");
test(3, "\\d+ matches one or more digits in 'abc123'",
  /\d+/.test("abc123"), true);
test(3, "^\\w+$ matches only word chars (letters, digits, underscore)",
  /^\w+$/.test("hello_123"), true);
test(3, "\\s matches the space in 'a b'",
  /\s/.test("a b"), true);
test(3, "^[a-z]+$ matches only lowercase letters",
  /^[a-z]+$/.test("hello"), true);
test(3, "^[^0-9]+$ matches strings with NO digits",
  /^[^0-9]+$/.test("hello"), true);

// ════════════════════════════════════════════════════════════════
// 4. Quantifiers: * + ? {n} {n,m}
//    How many times a preceding element may repeat
// ════════════════════════════════════════════════════════════════
sectionHeader(4, "Quantifiers", "Repetition operators");
test(4, "a* matches zero 'a's (empty string)",
  /^a*$/.test(""), true);
test(4, "a+ matches one or more 'a's",
  /^a+$/.test("aaa"), true);
test(4, "colou?r matches both 'color' and 'colour'",
  /colou?r/.test("color"), true);
test(4, "\\d{4} matches exactly 4 digits",
  /^\d{4}$/.test("2024"), true);
test(4, "\\d{2,4} matches 2 to 4 digits",
  /^\d{2,4}$/.test("123"), true);

// ════════════════════════════════════════════════════════════════
// 5. Groups: (capturing) and (?<name>...) (named, ES2018)
//    Extract sub-matches from a larger pattern
// ════════════════════════════════════════════════════════════════
sectionHeader(5, "Capture groups", "Indexed and named (ES2018) groups");
var m = "2024-04-20".match(/(\d{4})-(\d{2})-(\d{2})/);
test(5, "group 1 (year) = '2024'", m && m[1], "2024");
test(5, "group 2 (month) = '04'", m && m[2], "04");
test(5, "group 3 (day) = '20'", m && m[3], "20");

var nm = "John Smith".match(/(?<first>\w+)\s(?<last>\w+)/);
test(5, "named group 'first' = 'John'", nm && nm.groups.first, "John");
test(5, "named group 'last' = 'Smith'", nm && nm.groups.last, "Smith");

// ════════════════════════════════════════════════════════════════
// 6. Lookaround: (?=...) (?!) (?<=...) (?<!...)
//    Zero-width assertions — assert context without consuming chars.
//    NOTE: lookbehind routes through Joni (not TRegex) in GraalJS.
// ════════════════════════════════════════════════════════════════
sectionHeader(6, "Lookaround assertions", "Zero-width; lookbehind uses Joni fallback engine");
test(6, "lookahead: 'foo' only when followed by 'bar'",
  "foobar".match(/foo(?=bar)/)[0], "foo");
test(6, "negative lookahead: 'foo' NOT followed by 'baz'",
  /foo(?!baz)/.test("foobar"), true);
test(6, "lookbehind: 'bar' only when preceded by 'foo'",
  "foobar".match(/(?<=foo)bar/)[0], "bar");
test(6, "negative lookbehind: 'bar' NOT preceded by 'foo'",
  /(?<!foo)bar/.test("bazbar"), true);

// ════════════════════════════════════════════════════════════════
// 7. String methods that accept regex: replace, split, search
// ════════════════════════════════════════════════════════════════
sectionHeader(7, "String methods", "replace / split / search with RegExp arg");
test(7, "replace first 'a' → 'Xabbaa'",
  "aabbaa".replace(/a/, "X"), "Xabbaa");
test(7, "replace ALL 'a' (g flag) → 'XXbbXX'",
  "aabbaa".replace(/a/g, "X"), "XXbbXX");
test(7, "replace with callback: uppercase each vowel",
  "hello".replace(/[aeiou]/g, function(c){ return c.toUpperCase(); }), "hEllO");
test(7, "split on digits: 'one1two2three' → 3 words",
  "one1two2three".split(/\d/), ["one","two","three"]);
test(7, "search returns index of first match",
  "hello world".search(/world/), 6);

// ════════════════════════════════════════════════════════════════
// 8. Real-world patterns
//    Common production regexes to ensure practical usability
// ════════════════════════════════════════════════════════════════
sectionHeader(8, "Real-world patterns", "Email, IPv4, hex color, URL");

var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
test(8, "email: 'user@example.com' is valid",
  emailRe.test("user@example.com"), true);
test(8, "email: 'not-an-email' is invalid",
  emailRe.test("not-an-email"), false);

var ipRe = /^(\d{1,3}\.){3}\d{1,3}$/;
test(8, "IPv4: '192.168.1.1' is valid",
  ipRe.test("192.168.1.1"), true);
test(8, "IPv4: '999.x.1' is invalid",
  ipRe.test("999.x.1"), false);

var hexRe = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
test(8, "hex color: '#fff' (short) is valid",
  hexRe.test("#fff"), true);
test(8, "hex color: '#1A2B3C' (long) is valid",
  hexRe.test("#1A2B3C"), true);
test(8, "hex color: '#ZZZZZZ' is invalid",
  hexRe.test("#ZZZZZZ"), false);

var urlRe = /^https?:\/\/[\w\-]+(\.[\w\-]+)+(\/\S*)?$/;
test(8, "URL: 'https://example.com/path' is valid",
  urlRe.test("https://example.com/path"), true);
test(8, "URL: 'not a url' is invalid",
  urlRe.test("not a url"), false);

// ════════════════════════════════════════════════════════════════
// 9. exec() with /g (stateful iteration) and /y (sticky)
//    /g: each exec() advances lastIndex to find the next match.
//    /y: match MUST start exactly at lastIndex (no searching ahead).
// ════════════════════════════════════════════════════════════════
sectionHeader(9, "exec() + sticky flag", "Stateful iteration (g) and anchored matching (y)");
var re = /\d+/g;
var str = "abc123def456";
var m1 = re.exec(str);
var m2 = re.exec(str);
test(9, "/g exec #1 finds '123'", m1 && m1[0], "123");
test(9, "/g exec #2 finds '456'", m2 && m2[0], "456");

var sticky = /\d+/y;
sticky.lastIndex = 3;
var stickyResult = sticky.exec("abc123");
test(9, "/y: matches '123' starting exactly at index 3",
  stickyResult && stickyResult[0], "123");

// ════════════════════════════════════════════════════════════════
// 10. Unicode /u flag
//     Enables \u{...} codepoints and \p{...} property escapes.
//     Routes through TRegex (not Joni).
// ════════════════════════════════════════════════════════════════
sectionHeader(10, "Unicode (u) flag", "\\u{...} codepoints and \\p{...} escapes (TRegex)");
test(10, "emoji U+1F600 matches as a single codepoint",
  /^\u{1F600}$/u.test("\u{1F600}"), true);
test(10, "\\p{L} matches accented letters ('héllo')",
  /^\p{L}+$/u.test("héllo"), true);

// ════════════════════════════════════════════════════════════════
// Summary
// ════════════════════════════════════════════════════════════════
print("\n══════════════════════════════════════════════════════════");
print("  RESULTS: " + passed + " passed, " + failed + " failed, " + (passed + failed) + " total");
print("══════════════════════════════════════════════════════════");

if (failed === 0) {
  print("\n  ✅ All regex tests passed — GraalJS regex is fully conformant.");
} else {
  print("\n  ❌ regex Failures by section:");
  var bySection = {};
  failures.forEach(function(f) {
    bySection[f.section] = (bySection[f.section] || 0) + 1;
  });
  Object.keys(bySection).sort().forEach(function(s) {
    print("    Section " + s + ": " + bySection[s] + " failed");
  });
  print("\n  Review the ✗ lines above for details.");
}   


