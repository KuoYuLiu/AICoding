#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    double h = 0;
    cin >> n;
    for (int i = 1; i <= n; i++) h += 1.0 / i;
    cout << fixed << setprecision(6) << h << "\n";
    return 0;
}
