#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    double s = 0;
    for (int i = 0; i < n; i++) s += 0.1;
    cout << (s == n * 0.1 ? "equal" : "not equal") << "\n" << (fabs(s - n * 0.1) < 1e-9 ? "close" : "far") << "\n";
    return 0;
}
