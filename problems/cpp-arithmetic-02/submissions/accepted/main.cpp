#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int a, b, h;
    cin >> a >> b >> h;
    cout << fixed << setprecision(1) << (a + b) * h / 2.0 << "\n";
    return 0;
}
