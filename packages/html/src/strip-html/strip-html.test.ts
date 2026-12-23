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
        ["<pre>one\n  two</pre>", "one\n  two"],
        [
            "<p>a</p><pre>\n\n  x  y\n\n\tz\n</pre><p>b</p>",
            "a\n  x  y\n\n\tz\nb",
        ],
        ["<pre>a<br>b<br/><br>c</pre>", "a\nb\n\nc"],
        ["<pre><div>a</div>\n<div>  b</div></pre>", "a\n  b"],
        ["<pre><span>  </span></pre>x", "x"],
        ["<pre>&nbsp;&nbsp;a</pre>", "  a"],
        ["a&nbsp;b&nbsp; c&nbsp;", "a b c"],
        ["<select><option>A<option>B</select>", "A\nB"],
        ["a <!-- --> b", "a b"],
        ["1 < 2 &lt;b&gt;", "1 < 2 <b>"],
    ])("returns the text of %j", (html, expected) => {
        expect(stripHtml(html)).toBe(expected);
    });
});
