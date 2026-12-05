#include <iostream>
#include <string>
#include <algorithm>
#include <vector>
#include <map>
#include <set>
#include <sstream>
using namespace std;

int main() {
    int n;
    cin >> n;
    map<string, set<string>> course, student;
    for (int i = 0; i < n; i++) {
        string s, c;
        cin >> s >> c;
        course[c].insert(s);
        student[s].insert(c);
    }
    for (auto &p : course) {
        cout << p.first << " " << p.second.size() << ":";
        for (auto &s : p.second) cout << " " << s;
        cout << "\n";
    }
    string top;
    size_t most = 0;
    for (auto &p : student)
        if (p.second.size() > most) {
            most = p.second.size();
            top = p.first;
        }
    cout << top << " " << most << "\n";
    return 0;
}
