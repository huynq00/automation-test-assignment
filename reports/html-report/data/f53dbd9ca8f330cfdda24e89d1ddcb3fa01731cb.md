# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: auth/register.spec.ts >> Register User >> TC-32 signup with an existing email in different letter case is rejected as a duplicate
- Location: tests/auth/register.spec.ts:124:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('.signup-form').getByText('Email Address already exist!')
Expected: visible
Timeout: 3000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" locator('.signup-form').getByText('Email Address already exist!') with timeout 3000ms
  - waiting for locator('.signup-form').getByText('Email Address already exist!')

```

```yaml
- banner:
  - link "Website for practice automation":
    - /url: /
    - img "Website for practice automation"
  - list:
    - listitem:
      - link " Home":
        - /url: /
    - listitem:
      - link " Products":
        - /url: /products
    - listitem:
      - link " Cart":
        - /url: /view_cart
    - listitem:
      - link " Signup / Login":
        - /url: /login
    - listitem:
      - link " Test Cases":
        - /url: /test_cases
    - listitem:
      - link " API Testing":
        - /url: /api_list
    - listitem:
      - link " Video Tutorials":
        - /url: https://www.youtube.com/c/AutomationExercise
    - listitem:
      - link " Contact us":
        - /url: /contact_us
- heading "Enter Account Information" [level=2]
- text: Title
- radio "Mr."
- text: Mr.
- radio "Mrs."
- text: Mrs. Name
- superscript: "*"
- textbox "Name *": Same Mailbox
- text: Email
- superscript: "*"
- textbox "Email *" [disabled]: QA.AUTO.1795830122210.51C9B8F7@EXAMPLE.COM
- text: Password
- superscript: "*"
- textbox "Password *"
- text: Date of Birth
- combobox:
  - option "Day" [selected]
  - option "1"
  - option "2"
  - option "3"
  - option "4"
  - option "5"
  - option "6"
  - option "7"
  - option "8"
  - option "9"
  - option "10"
  - option "11"
  - option "12"
  - option "13"
  - option "14"
  - option "15"
  - option "16"
  - option "17"
  - option "18"
  - option "19"
  - option "20"
  - option "21"
  - option "22"
  - option "23"
  - option "24"
  - option "25"
  - option "26"
  - option "27"
  - option "28"
  - option "29"
  - option "30"
  - option "31"
- combobox:
  - option "Month" [selected]
  - option "January"
  - option "February"
  - option "March"
  - option "April"
  - option "May"
  - option "June"
  - option "July"
  - option "August"
  - option "September"
  - option "October"
  - option "November"
  - option "December"
- combobox:
  - option "Year" [selected]
  - option "2021"
  - option "2020"
  - option "2019"
  - option "2018"
  - option "2017"
  - option "2016"
  - option "2015"
  - option "2014"
  - option "2013"
  - option "2012"
  - option "2011"
  - option "2010"
  - option "2009"
  - option "2008"
  - option "2007"
  - option "2006"
  - option "2005"
  - option "2004"
  - option "2003"
  - option "2002"
  - option "2001"
  - option "2000"
  - option "1999"
  - option "1998"
  - option "1997"
  - option "1996"
  - option "1995"
  - option "1994"
  - option "1993"
  - option "1992"
  - option "1991"
  - option "1990"
  - option "1989"
  - option "1988"
  - option "1987"
  - option "1986"
  - option "1985"
  - option "1984"
  - option "1983"
  - option "1982"
  - option "1981"
  - option "1980"
  - option "1979"
  - option "1978"
  - option "1977"
  - option "1976"
  - option "1975"
  - option "1974"
  - option "1973"
  - option "1972"
  - option "1971"
  - option "1970"
  - option "1969"
  - option "1968"
  - option "1967"
  - option "1966"
  - option "1965"
  - option "1964"
  - option "1963"
  - option "1962"
  - option "1961"
  - option "1960"
  - option "1959"
  - option "1958"
  - option "1957"
  - option "1956"
  - option "1955"
  - option "1954"
  - option "1953"
  - option "1952"
  - option "1951"
  - option "1950"
  - option "1949"
  - option "1948"
  - option "1947"
  - option "1946"
  - option "1945"
  - option "1944"
  - option "1943"
  - option "1942"
  - option "1941"
  - option "1940"
  - option "1939"
  - option "1938"
  - option "1937"
  - option "1936"
  - option "1935"
  - option "1934"
  - option "1933"
  - option "1932"
  - option "1931"
  - option "1930"
  - option "1929"
  - option "1928"
  - option "1927"
  - option "1926"
  - option "1925"
  - option "1924"
  - option "1923"
  - option "1922"
  - option "1921"
  - option "1920"
  - option "1919"
  - option "1918"
  - option "1917"
  - option "1916"
  - option "1915"
  - option "1914"
  - option "1913"
  - option "1912"
  - option "1911"
  - option "1910"
  - option "1909"
  - option "1908"
  - option "1907"
  - option "1906"
  - option "1905"
  - option "1904"
  - option "1903"
  - option "1902"
  - option "1901"
  - option "1900"
- checkbox "Sign up for our newsletter!"
- text: Sign up for our newsletter!
- checkbox "Receive special offers from our partners!"
- text: Receive special offers from our partners!
- heading "Address Information" [level=2]
- paragraph:
  - text: First name
  - superscript: "*"
  - textbox "First name *"
- paragraph:
  - text: Last name
  - superscript: "*"
  - textbox "Last name *"
- paragraph:
  - text: Company
  - textbox "Company"
- paragraph:
  - text: Address
  - superscript: "*"
  - text: (Street address, P.O. Box, Company name, etc.)
  - textbox "Address * (Street address, P.O. Box, Company name, etc.)"
- paragraph:
  - text: Address 2
  - textbox "Address 2"
- paragraph:
  - text: Country
  - superscript: "*"
  - combobox "Country *":
    - option "India" [selected]
    - option "United States"
    - option "Canada"
    - option "Australia"
    - option "Israel"
    - option "New Zealand"
    - option "Singapore"
- paragraph:
  - text: State
  - superscript: "*"
  - textbox "State *"
- paragraph:
  - text: City
  - superscript: "*"
  - textbox "City * Zipcode *"
- paragraph:
  - text: Zipcode
  - superscript: "*"
  - textbox
- paragraph:
  - text: Mobile Number
  - superscript: "*"
  - textbox "Mobile Number *"
- button "Create Account"
- contentinfo:
  - heading "Subscription" [level=2]
  - textbox "Your email address"
  - button ""
  - paragraph: Get the most recent updates from our site and be updated your self...
  - paragraph: Copyright © 2021 All rights reserved
```

# Test source

```ts
  42  |         await expect(page).toHaveURL(/\/account_created$/);
  43  |         await expect(accountStatusPage.accountCreatedHeading).toHaveText('Account Created!');
  44  |         await accountStatusPage.continue();
  45  |         await expect(homePage.header.loggedInAs).toBeVisible();
  46  |         await expect(homePage.header.loggedInUsername).toHaveText(newUser.name);
  47  |       });
  48  | 
  49  |       await test.step('Verify account really exists in the backend', async () => {
  50  |         // UI says "created" — double-check through the API so we are not fooled by a UI-only message.
  51  |         expect(await api.verifyLogin(newUser.email, newUser.password)).toEqual({
  52  |           responseCode: 200,
  53  |           message: 'User exists!',
  54  |         });
  55  |       });
  56  | 
  57  |       await test.step('Logout', async () => {
  58  |         await homePage.header.logout();
  59  |         await expect(page).toHaveURL(/\/login$/);
  60  |         await expect(homePage.header.signupLoginLink).toBeVisible();
  61  |         await expect(homePage.header.loggedInAs).toBeHidden();
  62  |       });
  63  |     },
  64  |   );
  65  | 
  66  |   test(
  67  |     'TC-02 signup with an already registered email shows an error',
  68  |     { tag: '@negative' },
  69  |     async ({ page, loginPage, registeredUser }) => {
  70  |       await loginPage.open();
  71  |       await loginPage.startSignup('Another Name', registeredUser.email);
  72  | 
  73  |       await expect(loginPage.signupErrorMessage).toBeVisible();
  74  |       await expect(page).toHaveURL(/\/signup$/);
  75  |       await expect(loginPage.header.loggedInAs).toBeHidden();
  76  |     },
  77  |   );
  78  | 
  79  |   /**
  80  |    * Equivalence partitioning of the "New User Signup!" form (step 1).
  81  |    * Both fields are validated by the browser (`required`, `type="email"`),
  82  |    * so the form must not be submitted and the field must report why.
  83  |    */
  84  |   const invalidSignupInputs = [
  85  |     {
  86  |       title: 'empty name',
  87  |       name: '',
  88  |       email: 'valid.user@example.com',
  89  |       field: 'signupNameInput',
  90  |       reason: 'valueMissing',
  91  |     },
  92  |     { title: 'empty email', name: 'QA User', email: '', field: 'signupEmailInput', reason: 'valueMissing' },
  93  |     {
  94  |       title: 'email without at-sign', // no "@" in titles: Playwright reads @word as a tag
  95  |       name: 'QA User',
  96  |       email: 'qa.example.com',
  97  |       field: 'signupEmailInput',
  98  |       reason: 'typeMismatch',
  99  |     },
  100 |     {
  101 |       title: 'email without local part',
  102 |       name: 'QA User',
  103 |       email: '@example.com',
  104 |       field: 'signupEmailInput',
  105 |       reason: 'typeMismatch',
  106 |     },
  107 |   ] as const;
  108 | 
  109 |   for (const input of invalidSignupInputs) {
  110 |     test(`TC-20 signup is blocked for ${input.title}`, { tag: '@negative' }, async ({ page, loginPage }) => {
  111 |       await loginPage.open();
  112 |       await loginPage.startSignup(input.name, input.email);
  113 | 
  114 |       const validity = await fieldValidity(loginPage[input.field]);
  115 |       expect(validity.valid, `${input.field} should be invalid`).toBe(false);
  116 |       expect(validity[input.reason], `${input.field} should fail with ${input.reason}`).toBe(true);
  117 | 
  118 |       // Not submitted: still on the login/signup page, no account-information form.
  119 |       await expect(page).toHaveURL(/\/login$/);
  120 |       await expect(loginPage.signupHeading).toBeVisible();
  121 |     });
  122 |   }
  123 | 
  124 |   test(
  125 |     'TC-32 signup with an existing email in different letter case is rejected as a duplicate',
  126 |     {
  127 |       tag: '@negative',
  128 |       annotation: {
  129 |         type: 'known-bug',
  130 |         description: 'BUG-AE-03: the duplicate-email check is case-sensitive, so one mailbox can own two accounts.',
  131 |       },
  132 |     },
  133 |     async ({ loginPage, registeredUser }) => {
  134 |       await loginPage.open();
  135 |       await loginPage.startSignup('Same Mailbox', registeredUser.email.toUpperCase());
  136 |       // Precondition before test.fail(): the signup request got a real page back.
  137 |       await expect(loginPage.header.root).toBeVisible();
  138 | 
  139 |       test.fail();
  140 |       // Expected: the same "already exist" error as TC-02 (step 2 is never reached,
  141 |       // so no second account is created by this test).
> 142 |       await expect(loginPage.signupErrorMessage).toBeVisible({ timeout: 3_000 });
      |                                                  ^ Error: expect(locator).toBeVisible() failed
  143 |     },
  144 |   );
  145 | });
  146 | 
```