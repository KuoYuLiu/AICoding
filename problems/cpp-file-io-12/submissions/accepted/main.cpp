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
    cin.ignore();
    {
        ofstream out("diary.txt");
        for (int i = 0; i < n; i++) {
            string line;
            getline(cin, line);
            out << line << "\n";
        }
    }
    {
        ifstream in("diary.txt");
        ofstream out("numbered.txt");
        string line;
        int no = 0;
        while (getline(in, line)) {
            if (line.empty()) out << "\n";
            else out << setw(3) << setfill('0') << ++no << ": " << line << "\n";
        }
    }
    ifstream in("numbered.txt");
    string line;
    while (getline(in, line)) cout << line << "\n";
    return 0;
}
