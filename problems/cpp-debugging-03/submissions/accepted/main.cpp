#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int n;
    string text;
    cin >> n;
    cin.ignore();
    getline(cin, text);
    for (int i = 1; i <= n; i++) cout << i << ": " << text << "\n";
    return 0;
}
