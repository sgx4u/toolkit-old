import { describe, expect, it } from "vitest";
import { stripHtml } from "./strip-html.js";

describe("stripHtml", () => {
    it.each([
        ["", ""],
        ["plain", "plain"],
        ["<h1>Hi</h1><p>Fish &amp; <b>chips</b></p>", "Hi\nFish & chips"],
        ["a<br>b<script>x()</script>", "a\nb"],
        ["<style>p{}</style><!--c--><title>t</title>x", "x"],
        ["<p>  a \n\t b  </p>\n\n<p> </p><p>c</p>", "a b\nc"],
        ["<table><tr><td>a</td><td>b</td></tr></table>", "a b"],
        ["<pre>one\n  two</pre>", "one\ntwo"],
        ["a <!-- --> b", "a b"],
        ["1 < 2 &lt;b&gt;", "1 < 2 <b>"],
    ])("returns the text of %j", (html, expected) => {
        expect(stripHtml(html)).toBe(expected);
    });
});
