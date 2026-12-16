# Break Cover

**Every school holiday has someone pencilled in. Which days fall apart if work says no?**

[Open the planner](https://genomics-dot.github.io/break-cover/) · No account, install or calendar access. The first plan is fictional.

In the example, two adults have four days of leave each. There are nine weekdays and one day of childcare already arranged. The arithmetic works out perfectly. **Two dates still have no backup.**

| If work says no to… | What could change? |
| --- | --- |
| A on Monday, December 21 | B could ask for Monday, and A could take B’s Wednesday, December 23. Both stay within four days. |
| A on Tuesday, December 22 | Only A could ask for that day. Look for another arrangement. |

**Try the Monday denial.** Choose **Deny Mon, Dec 21**. The proposal changes Monday and Wednesday and leaves the other seven dates alone. Reset the example, then choose **Deny Tue, Dec 22** to see a gap. These shortcuts appear only on the untouched fictional example. They make the same changes as selecting **B only** on Monday or **Neither** on Tuesday.

![Fictional December break with zero open days, two requests without backup and a proposed switch between Monday and Wednesday.](example.png)

## Try your own dates

1. Select **Start my plan**. Enter your break’s inclusive start and end dates and the full days each adult could use during this break. Include weekends if needed.
2. Choose **Update proposal**. Check every day. The planner initially assumes either adult can request each day. Mark restrictions, days when neither can ask, and days with care already arranged. Include any public holidays that still require care.
3. Look at the open days first. Then check the dates with no backup. For the rest, each row shows the smallest change if that one request falls through.
4. Review the proposals together. Select the text to copy it or print it. Nothing is sent or booked. Changing the date range can reset daily choices. Reloading loses your work.

**Each alternative assumes exactly one denial.** Two swaps may need the same day. For multiple restrictions, update the daily choices and review the whole new proposal. Employers and carers need to confirm everything. No one is assumed available because they work from home.

## How the planner works

A break can span up to 42 calendar days. Each included date needs one adult for the whole day unless marked covered. Each adult has one fixed leave budget for this break. Use separate plans if balances reset and you cannot plan against a single budget. There is no school calendar, public holiday lookup, shift matching, care booking, leave approval or allowance for half days.

The planner handles days with a single candidate before assigning flexible dates. This maximizes the number of proposed dates because any flexible day can use either remaining budget. Among flexible days it tends to choose the adult with fewer assigned days. It does not optimize fairness or consecutive time off.

If A loses a date, B must be available that day. If B has leave left, only that date changes. Otherwise A must take one flexible B date in return. Without such a date, there is no way to keep all the previously proposed dates under the two budgets. The same reasoning works in reverse. A fallback may require changing an earlier request. Mark inflexible arrangements as covered and subtract any committed leave from the budget yourself.

Changing a date to the other adult applies the displayed fallback when possible. Other edits can recalculate the whole plan if keeping the current proposal would leave more dates open. Review the changed dates before making requests.

## Run locally and check the results

Keep `index.html`, `plan.js` and `ui.js` together and open `index.html` in a browser with JavaScript enabled. The page has no tracking, upload or storage code. A hosted visit requests the static site files from GitHub Pages. Dates and leave balances stay in the page. Your browser, clipboard and any shared copies have their own privacy settings.

Run `node tests.cjs` with a recent Node version and no packages. The tests compare the solver with an independent enumeration of all legal schedules for one to five dates, all five daily choices and both budgets from zero through the number of dates. They check 130,370 scenarios and 303,362 single denials, including whether the fewest other requests change. Longer schedules are outside the exhaustive check.

Optional macOS checks use `osascript -l JavaScript webkit.jxa` to exercise the page in a nonpersistent WebKit view. The bundled `capture.jxa` regenerates the fictional preview image when run the same way. The planner has had synthetic testing only. We have not verified how much time families save or tested physical phones, printers or screen readers.

## Why build this?

[Parentkind’s 2026 survey](https://nationalparentsurvey.parentkind.org/the-national-parent-survey-2026/0595506001788778943/p26) reports that 53% of employed parents with partners took leave separately to cover school holiday childcare. That finding motivated this project. It does not establish demand for this specific planner.

[TaskFamily](https://taskfamily.com/tools/break-coverage) lets families assign days and calculate costs. [Termy](https://termy.net/) plans a school year and allocates leave. Break Cover focuses on one break and the effect of each individual denial. We built it with Codex. Please use fictional dates for public examples or bug reports.
