<div align="center">
<h1 align="center">📝 What @sgx4u/india-toolkit Is 📝</h1>

<h3 align="center">Reads Indian identifiers such as PAN, GSTIN, IFSC, CIN and PIN code, works out GST, and writes and reads UPI payment links.</h3>

<p align="center">
    <img src="https://img.shields.io/badge/CHAPTER_1/2-2563eb?style=for-the-badge&labelColor=353535" alt="Chapter 1 of 2" />
    <img src="https://img.shields.io/badge/PACKAGE-16a34a?style=for-the-badge&labelColor=353535" alt="Package" />
</p>
</div>

<br />

<h2 id="in-one-paragraph">💡 In one paragraph</h2>

`@sgx4u/india-toolkit` is a set of 10 functions for Indian apps: readers of PAN, GSTIN, CIN, IFSC and PIN code, a GST calculator, and a writer and a reader of UPI payment links. A value that is not valid gives `undefined`, or an empty list of states. It never throws and has no dependency.

<br />

<h2 id="what-you-can-do">🧩 What you can do with it</h2>

- Tell whether a PAN belongs to a person, a company or another kind of holder
- Read the state and PAN inside a GSTIN, with its check digit verified
- Split an IFSC into bank and branch
- Find the postal region, the circle and the states of a PIN code
- Name the bank of an IFSC
- Read the listing, state, year and kind of a company from its CIN
- Split an invoice amount into CGST, SGST, UTGST or IGST
- Put a UPI payment into a link or a QR code, and read a scanned one

It leaves out GST cess, rounding to whole rupees, the signature of a UPI link and any question to a registry.

The [Functions section of the package README](../../../packages/india/README.md#functions) lists every function.

<br />

<h2 id="where-it-stands">📍 Where it stands</h2>

The package is version 1.0.0 and is not on npm.

<br />

<p align="center">
    <a href="./README.md">↑ Contents</a>
    &nbsp;&middot;&nbsp;
    <a href="./02-how-it-works.md"><b>Next: How it works →</b></a>
</p>
