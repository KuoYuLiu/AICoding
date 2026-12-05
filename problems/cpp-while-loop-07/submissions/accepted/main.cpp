#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int a, g, count = 0;
    cin >> a;
    while (cin >> g) {
        count++;
        if (g < a) cout << "bigger\n";
        else if (g > a) cout << "smaller\n";
        else {
            cout << "correct\n";
            break;
        }
    }
    cout << count << "\n";
    return 0;
}
