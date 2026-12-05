#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    string s;
    getline(cin, s);
    int up = 0, low = 0, other = 0;
    for (char c : s) {
        if (c >= 'A' && c <= 'Z') up++;
        else if (c >= 'a' && c <= 'z') low++;
        else other++;
    }
    cout << up << " " << low << " " << other << "\n";
    return 0;
}
