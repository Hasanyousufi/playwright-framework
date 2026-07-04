@login
Feature: Login to SauceDemo Application
  As a registered user
  I want to log in to SauceDemo
  So that I can access the product catalog

  Background:
    Given I am on the SauceDemo login page

  Scenario: Successful login with valid credentials
    When I enter the username "standard_user"
    And I enter the password "secret_sauce"
    And I click the Login button
    Then I should be redirected to the products page
    And the page title should be "Products"

  Scenario: Login with a locked out user should show an error
    When I enter the username "locked_out_user"
    And I enter the password "secret_sauce"
    And I click the Login button
    Then I should see the error message "Epic sadface: Sorry, this user has been locked out."

  Scenario: Login with empty credentials should show an error
    When I click the Login button
    Then I should see the error message "Epic sadface: Username is required"

  Scenario Outline: Login with multiple valid user types
    When I enter the username "<username>"
    And I enter the password "secret_sauce"
    And I click the Login button
    Then I should be redirected to the products page

    Examples:
      | username                |
      | standard_user           |
      | problem_user            |
      | performance_glitch_user |
