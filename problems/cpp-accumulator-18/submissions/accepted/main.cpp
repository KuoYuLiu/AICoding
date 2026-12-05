#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    string op;
    long long amt, bal = 0, low = 0;
    int idx = 0, firstNeg = 0;
    while (cin >> op && op != "end") {
        cin >> amt;
        idx++;
        bal += op == "+" ? amt : -amt;
        if (bal < low) low = bal;
        if (bal < 0 && firstNeg == 0) firstNeg = idx;
    }
    cout << bal << "\n" << low << "\n" << firstNeg << "\n";
    return 0;
}
