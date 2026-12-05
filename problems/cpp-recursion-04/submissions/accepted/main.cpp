#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

long long power(int b, int e) {
    if (e == 0) return 1;
    return b * power(b, e - 1);
}

int main() {
    int b, e;
    cin >> b >> e;
    cout << power(b, e) << "\n";
    return 0;
}
