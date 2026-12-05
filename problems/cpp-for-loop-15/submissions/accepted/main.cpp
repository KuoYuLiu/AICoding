#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int letters = 0, digits = 0, spaces = 0, others = 0;
    for (char c : s) {
        if (isalpha(c)) letters++;
        else if (isdigit(c)) digits++;
        else if (c == ' ') spaces++;
        else others++;
    }
    cout << letters << " " << digits << " " << spaces << " " << others << "\n";
    return 0;
}
