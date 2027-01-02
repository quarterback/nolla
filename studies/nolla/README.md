# Nolla interaction studies

Start with [pipes.html](pipes.html). Open it in a browser from a local checkout. Each study works offline with the fonts in this directory. The production build leaves this folder out.

![Inspection reports connected to Match records, Compare and Output](screens/pipes.png)

## The current direction

Make the records and the operations the interface. The participant can change the path through the records without writing a prompt. A selected module shows the rows it produces. The model is one operation in the graph.

The deposit dispute is a sample for trying the controls. These studies propose interactions. The artist’s statement stays in [content/site/nolla.md](../../content/site/nolla.md).

## Try a run

1. Select **Match records**. Inspect the paired rows below the canvas. Select **Compare** to see how the model classifies the differences.
2. Select **Run**. The initial quote is 103 tkn. The agent wants to reopen an unchanged page for 80 tkn and compare the records for 23 tkn. Choose **Use saved copy** and approve the comparison. The balance falls from 4,817 to 4,794.
3. Select **Exact words** in Compare. With both saved copies, the same graph costs 0 tkn. Look at how the hallway row changes.
4. To see a dispute, reset, approve the repeat read, and finish the run. Open **Call record** and select **Speak to a manager** on the repeat read. The refund applies to that charge once.

![A proposed file read waits for a decision](screens/watch.png)

## Edit the graph

Drag a module by its heading. To connect modules, click or tap an output socket and then an input socket. Dragging between sockets also works. Select an occupied input to unplug it. **Arrange** moves the modules without changing their connections.

Add **Filter rows** from the library. Connect Match records to the filter and the filter to Compare. Select Kitchen. The preview now contains one row. Connect Match records directly to Output to bypass the model. Only modules upstream of Output contribute to the price.

On a phone, scroll the module list sideways. Tap a heading to edit its settings below the canvas.

[Phone view](screens/phone.png) · [Phone approval](screens/phone-watch.png)

## Earlier studies

* [connections.html](connections.html) connects documents to individual questions. Tap the move-in report, keep the lease closed and ask with both files. Drag the 4 tkn charge to the manager or tap it. [Screenshot](screens/connections.png)
* [controls.html](controls.html) changes the controls when you select “whole deposit” or “carpet wear.” Pin the quotation setting to carry it across questions. Watch mode pauses each proposed operation. [Screenshot](screens/controls.png)

## Implementation notes

The records, token prices, model decisions and manager responses are fixtures for this software fiction. The browser performs the joins, filters, exact comparisons and accounting. The meaning comparison uses scripted results. The tool names illustrate proposed MCP operations. The studies make no network calls. Reloading clears the session.

In the canvas, `evaluate` computes a module's preview, `chain` finds the reachable operations and `decide` applies one decision. A veto switches the operation to its free alternative. Stopping leaves prior charges in the record. The lease is outside the allowed sources.

## References supplied for the studies

* [Dynamic Prompt Middleware, Drosos et al., CHIWORK 2025](https://www.iandrosos.me/images/chiwork25-27.pdf), section 4.2. The second study uses two fixed sets of options to illustrate contextual controls and session settings.
* [Dark Patterns Meet GUI Agents, Tang et al., 2025](https://arxiv.org/abs/2509.10723). The approval buttons and token ledger are design choices for this study.
* [Yahoo Pipes editor](https://wwwbroy.in.tum.de/misc/perlen/perlen-folien/2007_dornbusch.pdf). The canvas borrows the module library, connections and inspection panel.

The bundled Latin font subsets come from Fontsource. The fonts directory contains each family’s license.
