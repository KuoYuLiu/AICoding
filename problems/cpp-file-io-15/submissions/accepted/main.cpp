#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        string cmd;
        cin >> cmd;
        if (cmd == "add") {
            string id, name;
            cin >> id >> name;
            ofstream out("students.txt", ios::app);
            out << id << " " << name << "\n";
        } else if (cmd == "find") {
            string id, a, b, ans = "not found";
            cin >> id;
            ifstream in("students.txt");
            while (in >> a >> b)
                if (a == id) {
                    ans = b;
                    break;
                }
            cout << ans << "\n";
        } else {
            ifstream in("students.txt");
            string line;
            int count = 0;
            while (getline(in, line)) count++;
            cout << count << "\n";
        }
    }
    return 0;
}
