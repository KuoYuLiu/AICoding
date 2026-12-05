#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    long long a, b, c;
    cin >> a >> b >> c;
    cout << (a + b > c && a + c > b && b + c > a ? "yes" : "no") << "\n";
    return 0;
}
