@demo @english @web
Feature: English product introduction for Java Tutorial

  Scenario: Guide a new learner from the course map to function-level help
    Given I begin a recorded demo
    And I open the web application at path "/"
    When I narrate in "en-US" for at least 9 seconds:
      """
      Java Tutorial is a six-lesson course for developers moving to modern Java. The home page shows the complete path, from object-oriented design through decorators, concurrency, image processing, annotations, and Spring Boot.
      """
    And I click CSS "a[href='lessons/lesson_2/']"
    Then CSS "h1" contains text "Decorator Usage"
    When I narrate in "en-US" for at least 10 seconds:
      """
      Each lesson keeps the practical commands beside the learner workbook and instructor notes. Use the workbook for the two-hour learning flow, then run the demo, exercise, answer verification, or reset command shown here.
      """
    And I click CSS "main .list-item h3 a"
    Then CSS "main" contains text "Tutorial Comment"
    When I narrate in "en-US" for at least 11 seconds:
      """
      Every detected Java function has its own reference page. It explains the signature, concept, walkthrough, implementation checklist, edge cases, common mistakes, and source excerpt, so a learner can move from a question directly to the relevant code.
      """
    And I click CSS "nav a[href='/docs/']"
    Then CSS "h1" contains text "Course Docs"
    When I narrate in "en-US" for at least 8 seconds:
      """
      The documentation area completes the course with setup, assessment, delivery, edge-case, and facilitator guidance. This makes the same site useful for self-study and for running a structured class.
      """
    Then I finish the recorded demo
