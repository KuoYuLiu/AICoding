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
    for (int i = 0; i < n; i++) {
        string line;
        getline(cin, line);
        ofstream out("log.txt", ios::app);
        out << line << "\n";
    }
    ifstream in("log.txt");
    string line;
    int count = 0;
    while (getline(in, line)) {
        cout << line << "\n";
        count++;
    }
    cout << count << "\n";
    return 0;
}
