#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int x;
    cin >> x;
    if (x > 0) cout << "positive\n";
    else if (x < 0) cout << "negative\n";
    else cout << "zero\n";
    return 0;
}
