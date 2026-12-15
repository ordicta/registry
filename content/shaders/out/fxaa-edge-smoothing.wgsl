struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn rot_0( p_0 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_0 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S1 : f32 = p_0.x;
    var _S2 : f32 = p_0.y;
    return vec2<f32>(c_0 * _S1 - s_0 * _S2, s_0 * _S1 + c_0 * _S2);
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn aaScene_0( frag_0 : vec2<f32>,  res_0 : vec2<f32>,  t_0 : f32) -> vec3<f32>
{
    var p_1 : vec2<f32> = (vec2<f32>(2.0f) * frag_0 - res_0) / vec2<f32>(res_0.y);
    var q_0 : vec2<f32> = rot_0(p_1 - vec2<f32>(0.0f, 0.15000000596046448f), t_0 * 0.25f);
    var _S3 : f32 = q_0.y;
    var q2_0 : vec2<f32> = rot_0(p_1 - vec2<f32>(0.75f, 0.25f), - t_0 * 0.20000000298023224f);
    var _S4 : vec3<f32> = mix(mix(vec3<f32>(0.92000001668930054f, 0.89999997615814209f, 0.85000002384185791f), mix(vec3<f32>(0.10000000149011612f, 0.11999999731779099f, 0.20000000298023224f), vec3<f32>(0.94999998807907104f, 0.44999998807907104f, 0.15000000596046448f), vec3<f32>(step(0.0f, sin(q_0.x * 38.0f / (1.0f + 0.60000002384185791f * _S3 * _S3 + 0.30000001192092896f))))), vec3<f32>(smoothstep(0.0030000000260770321f, -0.0030000000260770321f, length(p_1 - vec2<f32>(-0.69999998807907104f, 0.20000000298023224f)) - 0.44999998807907104f))), vec3<f32>(0.10000000149011612f, 0.44999998807907104f, 0.60000002384185791f), vec3<f32>(smoothstep(0.0030000000260770321f, -0.0030000000260770321f, length(q2_0) - 0.30000001192092896f - 0.14000000059604645f * cos(atan2(q2_0.y, q2_0.x) * 5.0f))));
    var _S5 : f32 = p_1.y;
    var col_0 : vec3<f32>;
    if((_S5 < -0.34999999403953552f))
    {
        var z_0 : f32 = 1.0f / (- _S5 + 0.019999999552965164f);
        col_0 = mix(vec3<f32>(0.15000000596046448f, 0.15000000596046448f, 0.18000000715255737f), vec3<f32>(0.85000002384185791f, 0.81999999284744263f, 0.75f), vec3<f32>(modf1_0(floor(p_1.x * z_0 * 1.2000000476837158f) + floor(z_0 * 0.80000001192092896f + t_0 * 0.30000001192092896f), 2.0f)));
    }
    else
    {
        col_0 = _S4;
    }
    var i_0 : i32 = i32(0);
    loop
    {
        if((i_0 < i32(6)))
        {
        }
        else
        {
            break;
        }
        var fi_0 : f32 = f32(i_0);
        var _S6 : vec3<f32> = mix(col_0, vec3<f32>(0.05000000074505806f, 0.05000000074505806f, 0.079999998211860657f), vec3<f32>((smoothstep(0.0030000000260770321f, -0.0030000000260770321f, abs((p_1.x - (-1.6000000238418579f + fi_0 * 0.62000000476837158f)) * 0.89999997615814209f + (_S5 - -0.10000000149011612f) * (0.15000000596046448f + fi_0 * 0.11999999731779099f)) - 0.0040000001899898052f) * step(_S5, 0.0f) * step(-0.34999999403953552f, _S5))));
        var _S7 : i32 = i_0 + i32(1);
        col_0 = _S6;
        i_0 = _S7;
    }
    return col_0;
}

fn lumaOf_0( c_1 : vec3<f32>) -> f32
{
    return dot(c_1, vec3<f32>(0.29899999499320984f, 0.58700001239776611f, 0.11400000005960464f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_1 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var rgbM_0 : vec3<f32> = aaScene_0(fragCoord_0, res_1, time_1);
    var _S8 : f32 = fragCoord_0.x;
    var _S9 : f32 = res_1.x * 0.5f;
    if((_S8 < _S9))
    {
        if(((abs(_S8 - _S9)) < 1.5f))
        {
            return vec4<f32>(1.0f, 1.0f, 1.0f, 1.0f);
        }
        return vec4<f32>(rgbM_0, 1.0f);
    }
    var lM_0 : f32 = lumaOf_0(rgbM_0);
    var lNW_0 : f32 = lumaOf_0(aaScene_0(fragCoord_0 + vec2<f32>(-1.0f, 1.0f), res_1, time_1));
    var lNE_0 : f32 = lumaOf_0(aaScene_0(fragCoord_0 + vec2<f32>(1.0f, 1.0f), res_1, time_1));
    var lSW_0 : f32 = lumaOf_0(aaScene_0(fragCoord_0 + vec2<f32>(-1.0f, -1.0f), res_1, time_1));
    var lSE_0 : f32 = lumaOf_0(aaScene_0(fragCoord_0 + vec2<f32>(1.0f, -1.0f), res_1, time_1));
    var _S10 : f32 = min(lM_0, min(min(lNW_0, lNE_0), min(lSW_0, lSE_0)));
    var _S11 : f32 = max(lM_0, max(max(lNW_0, lNE_0), max(lSW_0, lSE_0)));
    var result_0 : vec3<f32>;
    if(((_S11 - _S10) >= (max(0.031199999153614044f, _S11 * 0.125f))))
    {
        var dir_0 : vec2<f32>;
        var _S12 : f32 = lNW_0 + lNE_0;
        dir_0[i32(0)] = - (_S12 - (lSW_0 + lSE_0));
        dir_0[i32(1)] = lNW_0 + lSW_0 - (lNE_0 + lSE_0);
        var _S13 : vec2<f32> = clamp(dir_0 * vec2<f32>((1.0f / (min(abs(dir_0.x), abs(dir_0.y)) + max((_S12 + lSW_0 + lSE_0) * 0.25f * 0.125f, 0.0078125f)))), vec2<f32>(-8.0f, -8.0f), vec2<f32>(8.0f, 8.0f));
        dir_0 = _S13;
        var _S14 : vec3<f32> = vec3<f32>(0.5f);
        var rgbA_0 : vec3<f32> = _S14 * (aaScene_0(fragCoord_0 + _S13 * vec2<f32>(-0.1666666567325592f), res_1, time_1) + aaScene_0(fragCoord_0 + _S13 * vec2<f32>(0.16666668653488159f), res_1, time_1));
        var rgbB_0 : vec3<f32> = rgbA_0 * _S14 + vec3<f32>(0.25f) * (aaScene_0(fragCoord_0 + _S13 * vec2<f32>(-0.5f), res_1, time_1) + aaScene_0(fragCoord_0 + _S13 * vec2<f32>(0.5f), res_1, time_1));
        var lB_0 : f32 = lumaOf_0(rgbB_0);
        var _S15 : bool;
        if((lB_0 < _S10))
        {
            _S15 = true;
        }
        else
        {
            _S15 = (lB_0 > _S11);
        }
        if(_S15)
        {
            result_0 = rgbA_0;
        }
        else
        {
            result_0 = rgbB_0;
        }
    }
    else
    {
        result_0 = rgbM_0;
    }
    if(((abs(_S8 - _S9)) < 1.5f))
    {
        return vec4<f32>(1.0f, 1.0f, 1.0f, 1.0f);
    }
    return vec4<f32>(result_0, 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S16 : f32 = pos_0.x;
    var _S17 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S17 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S17 = pos_0.y;
    }
    var _S18 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S16, _S17), u_0.resolution_0, u_0.time_0) );
    return _S18;
}

