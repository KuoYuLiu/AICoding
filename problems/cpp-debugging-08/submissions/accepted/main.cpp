#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    double a, b, c;
    cin >> a >> b >> c;
    cout << (fabs(a + b - c) < 1e-9 ? "equal" : "not equal") << "\n";
    return 0;
}
