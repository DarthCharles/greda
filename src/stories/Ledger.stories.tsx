import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge, Button, Card, CardContent, CardHeader } from "../index";
import { ArrowDown } from "../icons";

const meta = {
  id: "recipes-ledger",
  title: "Theming/Ledger",
  tags: ["!autodocs"],
  globals: { theme: "ledger" },
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const totals = [
  { label: "Income", amount: "MXN 2,400.00" },
  { label: "Spending", amount: "MXN 960.00" },
  { label: "Refunds", amount: "MXN 185.00" },
];

const accounts = [
  { name: "Nu credit card", lastFour: "4821", statement: "November 20" },
  { name: "Banamex credit card", lastFour: "0674", statement: "November 24" },
];

const spending = [
  {
    merchant: "Mercado Central",
    account: "Nu",
    date: "November 8",
    dateTime: "2026-11-08",
    amount: "MXN 640.00",
  },
  {
    merchant: "Panadería Norte",
    account: "Banamex",
    date: "November 19",
    dateTime: "2026-11-19",
    amount: "MXN 320.00",
  },
];

export const Default: Story = {
  render: () => (
    <article
      className="comal-ui mx-auto box-border w-full max-w-[960px] surface-primary px-lg py-xl text-body text-primary sm:px-2xl sm:py-2xl"
      aria-labelledby="ledger-title"
    >
      <header className="mb-lg flex flex-wrap items-baseline justify-between gap-x-lg gap-y-xs border-0 border-b border-solid border-secondary pb-lg">
        <h1 id="ledger-title" className="m-0 text-display">
          Monthly summary
        </h1>
        <time dateTime="2026-11" className="text-body text-secondary">
          November 2026
        </time>
      </header>

      <dl className="m-0 grid gap-x-lg sm:grid-cols-3">
        {totals.map(({ label, amount }) => (
          <div
            key={label}
            className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-0 border-b border-solid border-secondary py-sm sm:block sm:py-md"
          >
            <dt className="text-label text-secondary">{label}</dt>
            <dd className="m-0 whitespace-nowrap text-title tabular-nums sm:mt-2xs">
              {amount}
            </dd>
          </div>
        ))}
      </dl>

      <div className="my-2xl grid items-start gap-lg md:grid-cols-[1.25fr_1fr] md:gap-xl">
        <section aria-labelledby="ledger-accounts-title">
          <h2 id="ledger-accounts-title" className="m-0 text-title">
            Accounts
          </h2>
          <ul role="list" className="mb-0 mt-sm list-none p-0">
            {accounts.map(({ name, lastFour, statement }) => (
              <li
                key={lastFour}
                className="flex flex-wrap items-baseline justify-between gap-x-md gap-y-3xs border-0 border-t border-solid border-secondary py-sm"
              >
                <div>
                  <p className="m-0 text-body">{name}</p>
                  <p className="m-0 text-caption text-secondary">
                    Ending in {lastFour}
                  </p>
                </div>
                <p className="m-0 text-caption text-secondary">
                  Statement {statement}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <Card>
          <CardHeader>
            <h2 className="m-0 text-title">Statement review</h2>
            <p className="m-0 text-body text-secondary">
              Banamex credit card · November statement
            </p>
          </CardHeader>
          <CardContent>
            <Badge variant="outline">2 rows need review</Badge>
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="ledger-activity-title">
        <header className="mb-md flex flex-wrap items-center justify-between gap-md">
          <h2 id="ledger-activity-title" className="m-0 text-title">
            Activity
          </h2>
          <Button asChild>
            <a href="#ledger-transactions">
              View spending transactions
              <ArrowDown aria-hidden="true" />
            </a>
          </Button>
        </header>

        <section
          id="ledger-transactions"
          tabIndex={-1}
          aria-labelledby="ledger-transactions-title"
          className="min-w-0 scroll-mt-lg rounded-lg focus:outline focus:outline-[length:var(--focus-width)] focus:outline-ring focus:outline-offset-[var(--focus-offset)]"
        >
          <Card>
            <CardHeader>
              <h3
                id="ledger-transactions-title"
                className="m-0 text-body font-semibold"
              >
                Spending transactions
              </h3>
            </CardHeader>
            <CardContent>
              <table
                aria-labelledby="ledger-transactions-title"
                className="w-full border-collapse text-left text-body"
              >
                <thead className="text-label text-secondary">
                  <tr>
                    <th scope="col" className="py-xs pr-xs font-medium">
                      Merchant
                    </th>
                    <th
                      scope="col"
                      className="hidden px-xs py-xs font-medium sm:table-cell"
                    >
                      Account
                    </th>
                    <th
                      scope="col"
                      className="py-xs pl-xs text-right font-medium"
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {spending.map(
                    ({ merchant, account, date, dateTime, amount }) => (
                      <tr
                        key={dateTime}
                        className="border-0 border-t border-solid border-secondary align-top"
                      >
                        <td className="py-sm pr-xs">
                          {merchant}
                          <div className="text-caption text-secondary">
                            <time dateTime={dateTime}>{date}</time>
                            <span className="sm:hidden"> · {account}</span>
                          </div>
                        </td>
                        <td className="hidden px-xs py-sm text-secondary sm:table-cell">
                          {account}
                        </td>
                        <td className="whitespace-nowrap py-sm pl-xs text-right tabular-nums">
                          {amount}
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </CardContent>
          </Card>
        </section>
      </section>
    </article>
  ),
};
