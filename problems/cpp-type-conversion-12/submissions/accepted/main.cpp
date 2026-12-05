#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    string s, clean;
    cin >> s;
    for (char c : s)
        if (c != '$' && c != ',') clean += c;
    double price = stod(clean);
    cout << fixed << setprecision(2) << price * 0.8 << "\n";
    return 0;
}
