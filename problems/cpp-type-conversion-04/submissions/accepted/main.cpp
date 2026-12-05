#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    double x;
    cin >> x;
    int n = (int)x;
    cout << n << "\n" << fixed << setprecision(2) << x - n << "\n";
    return 0;
}
