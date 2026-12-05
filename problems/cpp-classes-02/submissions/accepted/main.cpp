#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
using namespace std;

class Student {
public:
    string name;
    int score;

    Student(string n, int s) : name(n), score(s) {}

    bool isPass() const {
        return score >= 60;
    }

    string describe() const {
        return name + " " + to_string(score) + (isPass() ? " pass" : " fail");
    }
};

int main() {
    int n, passed = 0;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string name;
        int score;
        cin >> name >> score;
        Student s(name, score);
        cout << s.describe() << "\n";
        if (s.isPass()) passed++;
    }
    cout << passed << "\n";
    return 0;
}
