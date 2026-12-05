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
        ofstream out("server.log");
        for (int i = 0; i < n; i++) {
            string line;
            getline(cin, line);
            out << line << "\n";
        }
    }
    int info = 0, warn = 0, err = 0;
    {
        ifstream in("server.log");
        ofstream errs("errors.log");
        string line;
        while (getline(in, line)) {
            stringstream ss(line);
            string time, level;
            ss >> time >> level;
            if (level == "INFO") info++;
            else if (level == "WARN") warn++;
            else {
                err++;
                errs << line << "\n";
            }
        }
    }
    cout << "INFO " << info << "\nWARN " << warn << "\nERROR " << err << "\n";
    ifstream errs("errors.log");
    string line;
    bool any = false;
    while (getline(errs, line)) {
        cout << line << "\n";
        any = true;
    }
    if (!any) cout << "no errors\n";
    return 0;
}
