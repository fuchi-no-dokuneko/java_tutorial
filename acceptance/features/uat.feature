@daily @uat @web
Feature: Daily acceptance of the Java Tutorial course site
  A learner or daily AI operator verifies the complete static learning path,
  generated reference pages, navigation, validation, and responsive recovery.

  Background:
    Given I open the web application at path "/"
    Then the web page title contains "Java Tutorial"
    And CSS "main" is visible
    And the browser has no page errors

  Scenario: Understand the course scope and six-lesson path from the home page
    Then CSS "h1" contains text "Java Tutorial For Developers Switching To Java"
    And exactly 6 elements match CSS "main > section.grid > section.panel"
    And CSS "main > section.grid > section.panel:first-child" contains text "Advanced OOP"
    And CSS "main > section.grid > section.panel:last-child" contains text "Spring Boot Hello World"
    And CSS "main" contains text "scripts/test.sh"
    And CSS "main" contains text "Function Coverage"
    And exactly 5 elements match CSS "main > .list .list-item"
    And the document has unique IDs and accessible controls

  Scenario: Navigate all lesson summaries and open the complete learner material
    When I click CSS "nav a[href='/lessons/']"
    Then the current web path ends with "/lessons/"
    And CSS "nav a.active" contains text "Lessons"
    And exactly 6 elements match CSS "main > .list > .list-item"
    When I click CSS "a[href='lesson_3/']"
    Then the current web path ends with "/lessons/lesson_3/"
    And CSS "h1" contains text "Multi-Threading"
    And CSS "main" contains text "Run"
    And CSS "main" contains text "Learner Workbook"
    And CSS "main" contains text "Instructor Notes"
    And CSS "main" contains text "Functions In This Lesson"
    And at least 1 elements match CSS "main .list-item h3 a"
    When I reload the web page
    Then the current web path ends with "/lessons/lesson_3/"
    And CSS "h1" contains text "Multi-Threading"

  Scenario: Read setup delivery assessment edge-case and facilitator documentation
    When I click CSS "nav a[href='/docs/']"
    Then the current web path ends with "/docs/"
    And CSS "nav a.active" contains text "Docs"
    And exactly 5 elements match CSS "main .list-item"
    And CSS "main" contains text "Learner Setup"
    And CSS "main" contains text "Edge Case Catalog"
    And CSS "main" contains text "Assessment Rubric"
    And CSS "main" contains text "Delivery Checklist"
    And CSS "main" contains text "Facilitator Guide"
    When I click CSS "a[href='/docs/learner-setup/']"
    Then CSS "h1" contains text "Learner Setup"
    And CSS "main" contains text "Required Software"
    And CSS "main" contains text "scripts/test.sh"
    And CSS "main" contains text "Troubleshooting"

  Scenario: Move from the generated function index into per-function guidance
    When I click CSS "nav a[href='/functions/']"
    Then the current web path ends with "/functions/"
    And CSS "nav a.active" contains text "Functions"
    And exactly 6 elements match CSS "main > .toc a"
    And at least 300 elements match CSS "main .list-item h3 a"
    When I click CSS "main .list-item h3 a"
    Then CSS "main" contains text "Location"
    And CSS "main" contains text "Run Context"
    And CSS "main" contains text "Signature"
    And CSS "main" contains text "Tutorial Comment"
    And CSS "main" contains text "Concept This Function Teaches"
    And CSS "main" contains text "Walkthrough"
    And CSS "main" contains text "Implementation Checklist"
    And CSS "main" contains text "Edge-Case Prompts"
    And CSS "main" contains text "Source Excerpt"

  Scenario: Detect broken routes across every generated navigation surface
    Then every same-origin link returns a successful response
    Given I open the web application at path "/lessons/"
    Then every same-origin link returns a successful response
    Given I open the web application at path "/docs/"
    Then every same-origin link returns a successful response
    Given I open the web application at path "/functions/"
    Then every same-origin link returns a successful response

  Scenario: Recover an unknown static route through the Pages home fallback
    Given I open the web application at path "/this-course-page-does-not-exist/"
    Then the unknown route is either a local 404 or the Pages home fallback
    Given I open the web application at path "/"
    Then the document response status is 200
    And CSS "h1" contains text "Java Tutorial For Developers Switching To Java"
    When I click CSS ".brand"
    Then the current web path ends with "/"
    And CSS "nav a.active" contains text "Home"

  Scenario: Keep course navigation usable on a narrow viewport
    When I set the viewport to 390 by 844
    And I reload the web page
    Then CSS ".brand" is visible
    And CSS "nav[aria-label='Primary']" is visible
    And CSS "h1" is visible
    And the page has no horizontal overflow
    And the document has unique IDs and accessible controls
    And I capture a screenshot named "java-tutorial-mobile.png"
