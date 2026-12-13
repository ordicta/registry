struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn hash21_0( p_0 : vec2<f32>) -> f32
{
    var _S1 : f32 = p_0.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S1, p_0.y, _S1) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn hash22_0( p_1 : vec2<f32>) -> vec2<f32>
{
    var _S2 : f32 = p_1.x;
    var q_2 : vec3<f32> = fract(vec3<f32>(_S2, p_1.y, _S2) * vec3<f32>(0.1031000018119812f, 0.10300000011920929f, 0.097300000488758087f));
    var q_3 : vec3<f32> = q_2 + vec3<f32>(dot(q_2, q_2.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_3.xx + q_3.yz) * q_3.zy);
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_0 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var _S3 : f32 = res_0.y;
    var _S4 : vec2<f32> = fragCoord_0 / vec2<f32>(_S3);
    var _S5 : vec3<f32> = mix(vec3<f32>(0.019999999552965164f, 0.029999999329447746f, 0.079999998211860657f), vec3<f32>(0.11999999731779099f, 0.15000000596046448f, 0.25f), vec3<f32>((fragCoord_0.y / _S3)));
    var l_0 : i32 = i32(0);
    var col_0 : vec3<f32> = _S5;
    loop
    {
        if((l_0 < i32(6)))
        {
        }
        else
        {
            break;
        }
        var fl_0 : f32 = f32(l_0);
        var _S6 : f32 = fl_0 * 0.11999999731779099f;
        var p_2 : vec2<f32> = _S4 * vec2<f32>((4.0f + fl_0 * 3.0f)) + vec2<f32>(sin(time_1 * 0.30000001192092896f + fl_0) * 0.5f, time_1 * (1.2000000476837158f - _S6));
        var ip_0 : vec2<f32> = floor(p_2);
        var _S7 : vec2<f32> = vec2<f32>(0.5f);
        var size_0 : f32 = 0.059999998658895493f + 0.059999998658895493f * (1.0f - fl_0 / 6.0f);
        var col_1 : vec3<f32> = col_0 + vec3<f32>((step(0.60000002384185791f, hash21_0(ip_0 + vec2<f32>((fl_0 * 13.0f)))) * smoothstep(size_0, size_0 * 0.30000001192092896f, length(fract(p_2) - _S7 - (hash22_0(ip_0 + vec2<f32>((fl_0 * 7.0f))) - _S7) * vec2<f32>(0.60000002384185791f))) * (1.0f - _S6)));
        l_0 = l_0 + i32(1);
        col_0 = col_1;
    }
    return vec4<f32>(col_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S8 : f32 = pos_0.x;
    var _S9 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S9 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S9 = pos_0.y;
    }
    var _S10 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S8, _S9), u_0.resolution_0, u_0.time_0) );
    return _S10;
}

