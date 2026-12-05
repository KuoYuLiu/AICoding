#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    long long x;
    cin >> x;
    if (x < 0) x = -x;
    cout << x << "\n";
    return 0;
}
