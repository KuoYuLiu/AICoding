#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    string s;
    cin >> s;
    long long v = 0;
    for (char c : s) v = v * 10 + (c - '0');
    cout << v << "\n" << v * 2 << "\n";
    return 0;
}
