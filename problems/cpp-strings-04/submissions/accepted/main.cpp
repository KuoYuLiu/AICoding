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
    string a, b;
    cin >> a >> b;
    if (a == b) cout << "same\n";
    else cout << (a < b ? a : b) << "\n";
    return 0;
}
