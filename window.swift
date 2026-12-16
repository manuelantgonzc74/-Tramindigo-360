import Foundation
import CoreGraphics
let wins = CGWindowListCopyWindowInfo([.optionOnScreenOnly,.excludeDesktopElements], kCGNullWindowID) as? [[String:Any]] ?? []
for win in wins {
 if win["kCGWindowOwnerPID"] as? Int == Int(CommandLine.arguments[1]), win["kCGWindowLayer"] as? Int == 0, let n=win["kCGWindowNumber"] as? Int {print(n);exit(0)}
}
exit(1)
