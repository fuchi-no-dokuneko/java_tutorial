@demo @cantonese @web
Feature: Java Tutorial 粵語產品介紹

  Scenario: 帶新學員由課程地圖去到函式級指引
    Given I begin a recorded demo
    And I open the web application at path "/"
    When I narrate in "yue-HK" for at least 9 seconds:
      """
      Java Tutorial 係畀識其他程式語言嘅開發者學現代 Java 嘅六課課程。首頁一次過列出物件導向、Decorator、並行處理、圖像處理、Annotation 同 Spring Boot 嘅完整路線。
      """
    And I click CSS "a[href='lessons/lesson_4/']"
    Then CSS "h1" contains text "Toy Edge Detect Library"
    When I narrate in "yue-HK" for at least 10 seconds:
      """
      每課都將實際執行指令、學員 workbook 同導師筆記放埋一齊。跟住 workbook 完成兩小時流程，再按需要執行示範、練習、答案驗證或者重設指令。
      """
    And I click CSS "main .list-item h3 a"
    Then CSS "main" contains text "Tutorial Comment"
    When I narrate in "yue-HK" for at least 11 seconds:
      """
      系統為每個偵測到嘅 Java 函式建立獨立參考頁，清楚解釋 signature、概念、步驟、實作清單、邊界情況、常見錯誤同原始碼節錄，方便由問題直接搵到相關程式。
      """
    And I click CSS "nav a[href='/docs/']"
    Then CSS "h1" contains text "Course Docs"
    When I narrate in "yue-HK" for at least 8 seconds:
      """
      文件區補齊安裝、評核、授課、邊界情況同導師指引，所以同一個網站既可以自學，亦可以用嚟帶一個有結構嘅課堂。
      """
    Then I finish the recorded demo
