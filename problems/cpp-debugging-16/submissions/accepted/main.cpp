#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int w, d;
    cin >> w >> d;
    cout << ((w + d % 7) % 7 + 7) % 7 << "\n";
    return 0;
}
