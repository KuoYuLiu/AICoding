#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    bool first = true;
    for (int i = 1; i <= n; i++) {
        if (i % 7 == 0 || to_string(i).find('7') != string::npos) continue;
        cout << (first ? "" : " ") << i;
        first = false;
    }
    cout << "\n";
    return 0;
}
