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
        ofstream out("text.txt");
        for (int i = 0; i < n; i++) {
            string line;
            getline(cin, line);
            out << line << "\n";
        }
    }
    ifstream in("text.txt");
    string line, w;
    int lineCount = 0, words = 0, chars = 0;
    while (getline(in, line)) {
        lineCount++;
        chars += line.size();
        stringstream ss(line);
        while (ss >> w) words++;
    }
    cout << lineCount << " " << words << " " << chars << "\n";
    return 0;
}
