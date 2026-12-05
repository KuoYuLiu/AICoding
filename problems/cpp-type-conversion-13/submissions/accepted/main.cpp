#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    cout << a / b * c << "\n" << fixed << setprecision(2) << a / b * (double)c << "\n" << (double)a / b * c << "\n";
    return 0;
}
