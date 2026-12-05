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
    int n;
    cin >> n;
    {
        ofstream out("grades.csv");
        for (int i = 0; i < n; i++) {
            string s;
            cin >> s;
            out << s << "\n";
        }
    }
    {
        ifstream in("grades.csv");
        ofstream rep("report.txt");
        string line;
        while (getline(in, line)) {
            stringstream ss(line);
            string name, field;
            getline(ss, name, ',');
            int total = 0;
            while (getline(ss, field, ',')) total += stoi(field);
            rep << name << " " << total << "\n";
        }
    }
    ifstream rep("report.txt");
    string name, top;
    int total, best = -1;
    while (rep >> name >> total) {
        cout << name << " " << total << "\n";
        if (total > best) {
            best = total;
            top = name;
        }
    }
    cout << "top: " << top << "\n";
    return 0;
}
