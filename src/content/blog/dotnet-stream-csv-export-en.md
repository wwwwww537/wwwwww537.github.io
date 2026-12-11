---
lang: en
title: "Stream CSV reports from .NET to bound export memory"
desc: "Write report rows incrementally, escape fields consistently, and handle interrupted downloads."
category: "Backend Engineering"
tech: [".NET", "CSV", "Async Streams"]
archiveDate: 2024-01-16
---

Loading a whole report into a list and then creating a large response string can keep two large buffers in memory. Enumerate rows asynchronously and write each row to the response when the file is meant for a single immediate download.

## Order the query and escape fields centrally

Use a deterministic order and read only the columns needed. This example encloses every field in double quotes and doubles internal quotes. Commas, line breaks, and quotes inside a value stay in their field.

```csharp
static string Quote(string value) =>
    "\"" + value.Replace("\"", "\"\"") + "\"";

await using var writer = new StreamWriter(
    response.Body, new UTF8Encoding(false), bufferSize: 8192, leaveOpen: true);
writer.NewLine = "\r\n";
await writer.WriteLineAsync("No,Title".AsMemory(), cancellationToken);
await foreach (var row in rows.WithCancellation(cancellationToken))
{
    var line = string.Join(",", Quote(row.No), Quote(row.Title ?? ""));
    await writer.WriteLineAsync(line.AsMemory(), cancellationToken);
}
await writer.FlushAsync(cancellationToken);
```

Set the filename, encoding, and content type before writing. If a spreadsheet will consume the file, apply an explicit policy for user input that looks like a formula. CSV field escaping does not determine how a spreadsheet interprets values. Agree on whether the consumer expects a UTF-8 BOM.

## Handle errors at the streaming boundary

Once output starts, a database failure cannot change the response into a structured JSON error. Log the interruption, terminate the stream, and make new downloads possible. If completeness and retries matter for long exports, generate a file in a background job and publish it only after it finishes.

Test quotes, commas, line breaks, and multilingual text in a spreadsheet. Also test mid-download cancellation and concurrent exports, watching connection occupancy, peak memory, and cancellation propagation.

[RFC 4180](https://www.rfc-editor.org/rfc/rfc4180)
