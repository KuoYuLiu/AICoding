#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int d = 2; d * d <= n; d++)
        if (n % d == 0) return false;
    return true;
}

int main() {
    int a, b;
    cin >> a >> b;
    string out;
    for (int x = a; x <= b; x++)
        if (isPrime(x)) out += (out.empty() ? "" : " ") + to_string(x);
    cout << (out.empty() ? "none" : out) << "\n";
    return 0;
}
