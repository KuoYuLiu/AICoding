#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    int k = (a > 0) + (b > 0) + (c > 0);
    cout << k << "\n" << boolalpha << (a > 0 && b > 0 && c > 0) << "\n" << (a == 0 || b == 0 || c == 0) << "\n";
    return 0;
}
