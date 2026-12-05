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
    string name;
    cin >> name;
    if (name == "make") {
        ofstream out(name);
        out << "made\n";
    }
    ifstream in(name);
    if (!in) {
        cout << "cannot open " << name << "\n";
    } else {
        string line;
        getline(in, line);
        cout << line << "\n";
    }
    return 0;
}
