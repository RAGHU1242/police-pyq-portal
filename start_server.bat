@echo off
title Police Exam PYQ Portal
echo ========================================================
echo  POLICE EXAMINATION PREVIOUS YEAR QUESTION PAPERS PORTAL
echo  AP & TS Police Recruitment CBT Practice
echo ========================================================
echo.
echo Starting local web server at http://localhost:8080 ...
start http://localhost:8080
python -m http.server 8080
pause

