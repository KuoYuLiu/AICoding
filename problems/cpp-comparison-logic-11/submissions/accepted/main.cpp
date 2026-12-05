#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    bool up = false, low = false, dig = false;
    for (char ch : s) {
        if (isupper(ch)) up = true;
        else if (islower(ch)) low = true;
        else if (isdigit(ch)) dig = true;
    }
    int k = (s.size() >= 8) + up + low + dig;
    cout << k << " " << (k == 4 ? "strong" : k >= 2 ? "medium" : "weak") << "\n";
    return 0;
}
