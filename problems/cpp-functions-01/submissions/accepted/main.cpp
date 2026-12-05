#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int square(int x) {
    return x * x;
}

int main() {
    int n;
    cin >> n;
    for (int i = 1; i <= n; i++) cout << square(i) << (i < n ? " " : "\n");
    return 0;
}
