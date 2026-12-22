// The review screen never sends the editor contents to a server.
export const samples = [
  {
    label: "Apex",
    file: "AccountLookup.cls",
    code: "public without sharing class AccountLookup {\n    public static void refresh(Set<Id> ids) {\n        for (Id accountId : ids) {\n            Account row = [\n                SELECT Id, Name FROM Account\n                WHERE Id = :accountId\n            ];\n            row.Rating = 'Hot';\n            update row;\n        }\n    }\n}",
    findings: [
      ["CK-SEC-002", 1],
      ["CK-APX-001", 4],
      ["CK-DML-001", 9],
    ],
  },
  {
    label: "LWC",
    file: "accountPicker.js",
    code: "import { LightningElement, api } from 'lwc';\n\nexport default class AccountPicker extends LightningElement {\n    @api record;\n    select() {\n        this.dispatchEvent(new CustomEvent('select', {\n            detail: this.record, bubbles: true, composed: true\n        }));\n    }\n}",
    findings: [["CK-LWC-002", 7]],
  },
  {
    label: "SOQL",
    file: "accountSearch.soql",
    code: "SELECT Id, Name, Phone, AnnualRevenue, Description\nFROM Account",
    findings: [
      ["CK-QRY-001", 2],
      ["CK-QRY-002", 1],
    ],
  },
] as const;
export const templates = [
  [
    "AccountReader.cls",
    "Apex service",
    "Return only the visible accounts for the supplied IDs.",
    "public with sharing class AccountReader {\n    public static List<Account> findByIds(Set<Id> ids) {\n        if (ids == null || ids.isEmpty()) {\n            return new List<Account>();\n        }\n        return [SELECT Id, Name FROM Account\n                WHERE Id IN :ids WITH USER_MODE\n                ORDER BY Name, Id];\n    }\n}",
  ],
  [
    "AccountHandler.cls",
    "Trigger handler",
    "Call from a before-insert or before-update trigger.",
    "public with sharing class AccountHandler {\n    public static void normalize(List<Account> rows) {\n        for (Account row : rows) {\n            row.Name = row.Name?.trim();\n        }\n    }\n}",
  ],
  [
    "AccountTrigger.trigger",
    "Apex trigger",
    "Use with the AccountHandler template. Merge into the existing trigger if present.",
    "trigger AccountTrigger on Account (before insert, before update) {\n    AccountHandler.normalize(Trigger.new);\n}",
  ],
  [
    "AccountSyncQueueable.cls",
    "Queueable with finalizer",
    "Replace the processing note with your operation and connect the failure reference to your logger.",
    "public with sharing class AccountSyncQueueable\n    implements Queueable, Finalizer {\n    private Set<Id> ids;\n    public AccountSyncQueueable(Set<Id> ids) {\n        this.ids = ids.clone();\n    }\n    public void execute(QueueableContext job) {\n        System.attachFinalizer(this);\n        List<Account> rows = [SELECT Id, Name FROM Account\n                             WHERE Id IN :ids WITH USER_MODE];\n        // Process the visible accounts idempotently.\n    }\n    public void execute(FinalizerContext result) {\n        if (result.getResult() != ParentJobResult.SUCCESS) {\n            System.debug(LoggingLevel.ERROR,\n                'Account sync failed ' + result.getAsyncApexJobId());\n        }\n    }\n}",
  ],
  [
    "PartnerClient.cls",
    "Integration callout",
    "Configure the Partner_API named credential and authorize its principal first.",
    "public with sharing class PartnerClient {\n    public class PartnerException extends Exception {}\n    public static String fetchStatus() {\n        HttpRequest req = new HttpRequest();\n        req.setEndpoint('callout:Partner_API/v1/status');\n        req.setMethod('GET');\n        req.setTimeout(10000);\n        HttpResponse res = new Http().send(req);\n        if (res.getStatusCode() != 200) {\n            throw new PartnerException('Status lookup failed');\n        }\n        return res.getBody();\n    }\n}",
  ],
  [
    "PartnerMock.cls",
    "HTTP callout mock",
    "Register the mock in your Apex test before invoking the client.",
    "@IsTest\npublic class PartnerMock implements HttpCalloutMock {\n    public HttpResponse respond(HttpRequest req) {\n        Assert.areEqual('GET', req.getMethod(), 'Status is read only');\n        HttpResponse res = new HttpResponse();\n        res.setStatusCode(200);\n        res.setHeader('Content-Type', 'application/json');\n        res.setBody('{\"status\":\"ready\"}');\n        return res;\n    }\n}",
  ],
  [
    "PartnerClientTest.cls",
    "Apex test",
    "Pair with PartnerClient and PartnerMock. Add error responses for the negative paths.",
    "@IsTest\nprivate class PartnerClientTest {\n    @IsTest static void returnsReadyStatus() {\n        Test.setMock(HttpCalloutMock.class, new PartnerMock());\n        Test.startTest();\n        String body = PartnerClient.fetchStatus();\n        Test.stopTest();\n        Map<String,Object> data = (Map<String,Object>)\n            JSON.deserializeUntyped(body);\n        Assert.areEqual('ready', data.get('status'),\n            'The service must return the current partner status');\n    }\n}",
  ],
  [
    "AccountFactory.cls",
    "Test data factory",
    "Build unsaved records so each test controls its own DML.",
    "@IsTest\npublic class AccountFactory {\n    public static List<Account> build(Integer count) {\n        List<Account> rows = new List<Account>();\n        for (Integer i = 0; i < count; i++) {\n            rows.add(new Account(Name = 'Sample ' + i));\n        }\n        return rows;\n    }\n}",
  ],
  [
    "SummaryAction.cls",
    "Flow invocable action",
    "Keep output order aligned with the bulk input. Add access checks before any data access.",
    "public with sharing class SummaryAction {\n    public class Input {\n        @InvocableVariable(required=true) public String label;\n        public Input() {}\n    }\n    @InvocableMethod(label='Normalize labels'\n        description='Trims each supplied label. No record changes.')\n    public static List<String> normalize(List<Input> inputs) {\n        List<String> results = new List<String>();\n        for (Input item : inputs) {\n            results.add(item?.label?.trim());\n        }\n        return results;\n    }\n}",
  ],
  [
    "AccountPage.soql",
    "SOQL page",
    "Bind the account IDs in Apex. Use cursor pagination for larger result sets.",
    "SELECT Id, Name, Industry\nFROM Account\nWHERE Id IN :accountIds\nWITH USER_MODE\nORDER BY Name ASC, Id ASC\nLIMIT 50",
  ],
];
export const checklist = [
  [
    "Data access",
    "Confirm sharing, record authorization and field access for every entry point.",
    "CK-SEC-001",
  ],
  [
    "Sensitive data",
    "Remove credentials, customer payloads and personal data from logs and fixtures.",
    "CK-SEC-004",
  ],
  [
    "Bulk processing",
    "Check SOQL, DML and asynchronous calls inside loops.",
    "CK-APX-001",
  ],
  [
    "Failure handling",
    "Verify partial results, rollback and retry behavior.",
    "CK-DML-002",
  ],
  [
    "Test coverage",
    "Run positive, negative, restricted-user and bulk tests. Check meaningful assertions.",
    "CK-TST-001",
  ],
  [
    "Automation",
    "Check existing automation, execution order, recursion and fault paths.",
    "CK-FLW-001",
  ],
  [
    "Documentation",
    "Update public contracts and justify any privileged operations.",
    "CK-DOC-001",
  ],
  [
    "Static analysis",
    "Run the project ruleset and review every new finding.",
    "CK-OPS-001",
  ],
  [
    "Deployment",
    "Verify metadata dependencies, API versions, target-org validation and rollback.",
    "CK-OPS-002",
  ],
];
export const decisions = [
  [
    "Flow or Apex?",
    "How complex is the automation?",
    [
      [
        "Simple update to the same record",
        "Before-save Flow",
        "Keep the entry condition narrow and update the triggering record without a second write.",
        "CK-TRG-003",
      ],
      [
        "Orchestration with one complex calculation",
        "Flow with invocable Apex",
        "Keep orchestration visible in Flow. Isolate computation in a bulk-safe action.",
        "CK-FLW-004",
      ],
      [
        "Dense automation and a shared transaction",
        "Apex trigger with handler",
        "Coordinate execution in one entry point and measure the complete transaction.",
        "CK-TRG-001",
      ],
    ],
  ],
  [
    "Queueable or Batch?",
    "What is the workload?",
    [
      [
        "Bounded work after a transaction",
        "Queueable Apex",
        "Pass a compact ID set and define failure handling, retry limits and idempotency.",
        "CK-ASY-002",
      ],
      [
        "Large query spanning transactions",
        "Batch Apex",
        "Process independent scopes. Keep cross-scope state small and plan for partial failures.",
        "CK-ASY-003",
      ],
    ],
  ],
  [
    "User or system mode?",
    "Whose access should control this operation?",
    [
      [
        "The requesting user",
        "User mode",
        "Enforce sharing and object and field access at the database operation. Test restricted users.",
        "CK-SEC-001",
      ],
      [
        "An approved privileged process",
        "Scoped service with explicit authorization",
        "Document the minimum elevation needed. Review record sharing independently and audit the operation.",
        "CK-SEC-002",
      ],
    ],
  ],
  [
    "Partial DML or rollback?",
    "Can the records succeed independently?",
    [
      [
        "Yes, independent imports",
        "Partial DML",
        "Inspect every result and report row failures against the source input.",
        "CK-DML-002",
      ],
      [
        "No, a single business transaction",
        "Atomic DML",
        "Propagate the failure or roll back dependent changes at a deliberate boundary.",
        "CK-DML-003",
      ],
    ],
  ],
  [
    "SOQL or Comparator?",
    "Where is the sort key available?",
    [
      [
        "On the queried records",
        "ORDER BY",
        "Define direction, null placement and a unique tie-breaker in SOQL.",
        "CK-APX-004",
      ],
      [
        "Computed after data is assembled",
        "Comparator",
        "Resolve nulls explicitly before applying direction. Unit test ties and empty lists.",
        "CK-APX-004",
      ],
    ],
  ],
] as const;
export const releases = [
  [
    "Winter ’27",
    "68.0",
    "Apex heap limits",
    "Released",
    "Synchronous heap increases to 10 MB and asynchronous heap to 25 MB. Continue measuring large payloads and batch scope sizes.",
    "CK-PERF-001",
  ],
  [
    "Winter ’27",
    "68.0",
    "Enforced Flow user permissions",
    "Released",
    "Screen and autolaunched flows can explicitly enforce user access when called by higher-privilege automation.",
    "CK-FLW-003",
  ],
  [
    "Winter ’27",
    "68.0",
    "LWC template expressions",
    "Released",
    "Use concise presentation expressions in templates. Keep business decisions in a testable function.",
    "CK-LWC-003",
  ],
  [
    "Winter ’27",
    "68.0",
    "Apex integration tests",
    "Developer preview",
    "Experiment with live callouts in supported scratch orgs. Clean up side effects explicitly and retain unit tests for coverage.",
    "CK-TST-004",
  ],
  [
    "Summer ’26",
    "67.0",
    "User mode by default",
    "Released",
    "Review default access modes, sharing, and legacy WITH SECURITY_ENFORCED syntax before raising a class API version.",
    "CK-SEC-001",
  ],
  [
    "Summer ’26",
    "67.0",
    "Trigger database access",
    "Released",
    "Review database operations inside trigger bodies as well as those in the handler. Test both with restricted users.",
    "CK-TRG-001",
  ],
  [
    "Spring ’26",
    "66.0",
    "Visible invocable constructors",
    "Released",
    "Parameter classes must expose an accessible no-argument constructor. Check existing custom constructors during upgrades.",
    "CK-FLW-004",
  ],
  [
    "Spring ’26",
    "66.0",
    "Apex and pagination cursors",
    "Released",
    "Evaluate cursors when query results need to be processed or displayed in manageable pages.",
    "CK-PERF-001",
  ],
  [
    "Spring ’26",
    "66.0",
    "RunRelevantTests",
    "Beta",
    "Evaluate selective deployment testing against a known test baseline. Keep the approved production test policy in place.",
    "CK-OPS-001",
  ],
];
export const releaseLinks: Record<string, string> = {
  "68.0":
    "https://developer.salesforce.com/blogs/2026/10/developers-guide-to-the-winter-27-release",
  "67.0":
    "https://developer.salesforce.com/blogs/2026/06/the-salesforce-developers-guide-to-the-summer-26-release",
  "66.0":
    "https://help.salesforce.com/s/articleView?id=release-notes.rn_apex.htm&language=en_US&release=260&type=5",
};
export const quiz = [
  [
    "An import processes 200 records. Which change removes query growth per input?",
    [
      "Move each query into a helper",
      "Collect keys and fetch related data once",
      "Add LIMIT 1 inside the loop",
    ],
    1,
    "CK-APX-001",
  ],
  [
    "Which value reliably links a partial update result to its source row?",
    [
      "The input list position",
      "The error message",
      "The result ID in every failure",
    ],
    0,
    "CK-DML-002",
  ],
  [
    "A single customer retries a timed-out payment request. Which key should be sent to a partner that supports idempotency?",
    ["A fresh timestamp", "The customer name", "The original operation key"],
    2,
    "CK-API-003",
  ],
  [
    "A list is sorted by a non-unique amount. What keeps ties predictable?",
    [
      "A larger page size",
      "A unique secondary key",
      "A different sort direction",
    ],
    1,
    "CK-APX-004",
  ],
  [
    "What should happen if a negative test unexpectedly succeeds?",
    ["Fail the test explicitly", "Catch every exception", "Skip the assertion"],
    0,
    "CK-TST-002",
  ],
] as const;
