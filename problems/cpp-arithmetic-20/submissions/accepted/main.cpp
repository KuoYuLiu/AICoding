#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    double P, r;
    int n;
    cin >> P >> r >> n;
    double i = r / 1200, pay = r == 0 ? P / n : P * i * pow(1 + i, n) / (pow(1 + i, n) - 1);
    double interest1 = P * i;
    cout << fixed << setprecision(2) << pay << "\n" << pay * n - P << "\n" << interest1 << "\n" << pay - interest1 << "\n";
    return 0;
}
