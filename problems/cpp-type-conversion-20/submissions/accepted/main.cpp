#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
using namespace std;

int main() {
    int n;
    cin >> n;
    string ones[] = {"zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
                     "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
                     "seventeen", "eighteen", "nineteen"};
    string tens[] = {"", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"};
    if (n == 0) {
        cout << "zero\n";
        return 0;
    }
    string out;
    if (n >= 1000) out += ones[n / 1000] + " thousand";
    int h = n / 100 % 10, r = n % 100;
    if (h > 0) out += (out.empty() ? "" : " ") + ones[h] + " hundred";
    if (r > 0) {
        string part;
        if (r < 20) part = ones[r];
        else part = tens[r / 10] + (r % 10 > 0 ? "-" + ones[r % 10] : "");
        out += (out.empty() ? "" : " ") + part;
    }
    cout << out << "\n";
    return 0;
}
