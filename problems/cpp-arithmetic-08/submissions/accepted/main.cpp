#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    double P, r;
    int n;
    cin >> P >> r >> n;
    double simple = P * (1 + r * n / 100), comp = P * pow(1 + r / 100, n);
    cout << fixed << setprecision(2) << simple << "\n" << comp << "\n" << comp - simple << "\n";
    return 0;
}
